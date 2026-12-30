import isNullOrUndefined from 'utils/isNullOrUndefined';
import {
  singleQuestion,
  multiQuestion,
  phoneQuestion,
  rankOrderQuestion,
  urlQuestion,
} from 'models/Session/QuestionTypes';

import messages from '../messages';

export const getSettingsWithDefaults = (type, settings) => {
  switch (type) {
    case singleQuestion.id:
    case multiQuestion.id:
    case rankOrderQuestion.id:
      return {
        ...settings,
        answer_image_size: settings?.answer_image_size ?? 'medium',
      };
    case phoneQuestion.id:
      return {
        ...settings,
        preferred_time: settings?.preferred_time ?? true,
      };
    case urlQuestion.id:
      return {
        ...settings,
        interpolate_variables: settings?.interpolate_variables ?? false,
      };
    default:
      return settings;
  }
};

export const orderSettings = (settings) =>
  settings && {
    ...(!isNullOrUndefined(settings.video) && {
      video: settings.video,
    }),
    ...(!isNullOrUndefined(settings.image) && {
      image: settings.image,
    }),
    ...(!isNullOrUndefined(settings.title) && {
      title: settings.title,
    }),
    ...(!isNullOrUndefined(settings.subtitle) && {
      subtitle: settings.subtitle,
    }),
    ...(!isNullOrUndefined(settings.narrator_skippable) && {
      narrator_skippable: settings.narrator_skippable,
    }),
    ...(!isNullOrUndefined(settings.proceed_button) && {
      proceed_button: settings.proceed_button,
    }),
    ...(!isNullOrUndefined(settings.required) && {
      required: settings.required,
    }),
    ...(!isNullOrUndefined(settings.none_of_above) && {
      none_of_above: settings.none_of_above,
    }),
    ...(!isNullOrUndefined(settings.show_file_description) && {
      show_file_description: settings.show_file_description,
    }),
    ...(!isNullOrUndefined(settings.start_autofinish_timer) && {
      start_autofinish_timer: settings.start_autofinish_timer,
    }),
    ...(!isNullOrUndefined(settings.show_dashboard_button) && {
      show_dashboard_button: settings.show_dashboard_button,
    }),
    ...(!isNullOrUndefined(settings.interpolate_variables) && {
      interpolate_variables: settings.interpolate_variables,
    }),
    ...(!isNullOrUndefined(settings.show_number) && {
      show_number: settings.show_number,
    }),
    ...(!isNullOrUndefined(settings.preferred_time) && {
      preferred_time: settings.preferred_time,
    }),
    ...(!isNullOrUndefined(settings.text_limit) && {
      text_limit: settings.text_limit,
    }),
    ...('min_length' in settings && {
      min_length: settings.min_length,
    }),
    ...('max_length' in settings && {
      max_length: settings.max_length,
    }),
    ...('answer_image_size' in settings && {
      answer_image_size: settings.answer_image_size ?? 'medium',
    }),
  };

export const getSettingOptionTooltipText = (formatMessage, setting) => {
  let tooltipText;
  try {
    tooltipText = formatMessage(messages[`${setting}_tooltip_text`]);
  } catch (e) {
    tooltipText = null;
  }
  return tooltipText;
};
