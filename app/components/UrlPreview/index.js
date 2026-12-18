/**
 *
 * UrlPreview
 *
 */

import React, { memo } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';

import { colors, themeColors } from 'theme';

import { useUrlMetadata } from 'utils/useUrlMetadata';

import Box from 'components/Box';
import Row from 'components/Row';
import Text from 'components/Text';
import Loader from 'components/Loader';
import ErrorAlert from 'components/ErrorAlert';

import { ClampedText, Thumbnail, Url, ClampedTitle } from './styled';
import messages from './messages';

const getPreviewUrl = (link, stripQuery) => {
  if (!link || !stripQuery) return link;
  try {
    const parsed = new URL(link);
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return link.split(/[?#]/)[0];
  }
};

const isHttpUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);

const UrlPreview = ({ link, handleClick, showError, stripQueryForPreview }) => {
  const { formatMessage } = useIntl();
  const previewUrl = getPreviewUrl(link, stripQueryForPreview);
  const { metadata, isFetching, error } = useUrlMetadata(previewUrl);
  const hasHttpLink = isHttpUrl(link);
  const targetUrl = stripQueryForPreview && hasHttpLink ? link : metadata?.url;
  const showFallbackLink =
    stripQueryForPreview && !metadata && Boolean(error) && hasHttpLink;

  const redirectToLink = () => {
    if (handleClick) handleClick();
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const image = metadata?.image || metadata?.images?.[0];

  return (
    <Box my={5} width="100%">
      {metadata && (
        <Box bg={colors.white}>
          <Row>
            <Box bgc="transparent" padding={20} width={image ? '70%' : '100%'}>
              {metadata.title && (
                <Url
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClick}
                >
                  <ClampedTitle>{metadata.title}</ClampedTitle>
                </Url>
              )}
              {metadata?.description && (
                <Url
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClick}
                >
                  <ClampedText mt={8} mb={13} fontSize={11}>
                    {metadata?.description}
                  </ClampedText>
                </Url>
              )}
              {metadata.url && (
                <Url
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClick}
                >
                  <Text
                    wordBreak="break-all"
                    my={3}
                    fontSize={9}
                    color={themeColors.secondary}
                  >
                    {metadata.url}
                  </Text>
                </Url>
              )}
            </Box>
            {image && <Thumbnail image={image} onClick={redirectToLink} />}
          </Row>
        </Box>
      )}
      {showFallbackLink && (
        <Box bg={colors.white}>
          <Box bgc="transparent" padding={20} width="100%">
            <Url
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClick}
            >
              <Text
                wordBreak="break-all"
                my={3}
                fontSize={11}
                color={themeColors.secondary}
              >
                {previewUrl}
              </Text>
            </Url>
          </Box>
        </Box>
      )}
      {showError && error && (
        <ErrorAlert
          errorText={formatMessage(
            messages[error.response?.status ?? 'defaultErrorMessage'],
          )}
          mt={16}
        />
      )}
      {isFetching && (
        <Row>
          <Loader type="inline" />
        </Row>
      )}
    </Box>
  );
};

UrlPreview.propTypes = {
  link: PropTypes.string,
  handleClick: PropTypes.func,
  showError: PropTypes.bool,
  stripQueryForPreview: PropTypes.bool,
};

export default memo(UrlPreview);
